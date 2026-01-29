using HomesteadManager.Api.Data;
using HomesteadManager.Api.Dtos;
using HomesteadManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HomesteadManager.Api.Endpoints;

public static class TreeEndpoints
{
    public static IEndpointRouteBuilder MapTreeEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/trees")
            .WithTags("Trees");

        group.MapGet("/", async (AppDbContext db) =>
            await db.Trees
                .OrderByDescending(tree => tree.CreatedAt)
                .ThenByDescending(tree => tree.DatePlanted)
                .ToListAsync());

        group.MapGet("/summary", async (AppDbContext db) =>
        {
            var totalTrees = await db.Trees.CountAsync();
            var graftedTrees = await db.Trees.CountAsync(tree => tree.IsGrafted);
            var successfulGrafts = await db.Trees.CountAsync(tree => tree.IsGrafted && tree.GraftStatus == GraftStatus.Successful);
            var pendingGrafts = await db.Trees.CountAsync(tree => tree.IsGrafted && tree.GraftStatus == GraftStatus.Pending);
            var successRate = graftedTrees == 0 ? 0 : Math.Round(100.0 * successfulGrafts / graftedTrees, 1);

            var statusBreakdown = await db.Trees
                .GroupBy(tree => tree.Status)
                .Select(group => new
                {
                    status = group.Key.ToString(),
                    count = group.Count()
                })
                .OrderByDescending(item => item.count)
                .ToListAsync();

            return Results.Ok(new
            {
                totalTrees,
                graftedTrees,
                pendingGrafts,
                graftSuccessRate = successRate,
                statusBreakdown
            });
        });

        group.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
            var tree = await db.Trees.FindAsync(id);
            return tree is null ? Results.NotFound() : Results.Ok(tree);
        });

        group.MapPost("/", async (TreeUpsertRequest request, AppDbContext db) =>
        {
            if (!TryValidate(request, out var error))
            {
                return Results.BadRequest(new { message = error });
            }

            var graftStatus = ResolveGraftStatus(request.IsGrafted, request.GraftStatus);

            var tree = new Tree
            {
                Species = request.Species.Trim(),
                Variety = request.Variety.Trim(),
                Rootstock = request.Rootstock?.Trim(),
                Scion = request.Scion?.Trim(),
                Location = request.Location?.Trim(),
                DatePlanted = request.DatePlanted == default ? DateTime.Today : request.DatePlanted,
                IsGrafted = request.IsGrafted,
                GraftStatus = graftStatus,
                Status = request.Status
            };

            db.Trees.Add(tree);
            await db.SaveChangesAsync();

            return Results.Created($"/api/trees/{tree.Id}", tree);
        });

        group.MapPut("/{id:int}", async (int id, TreeUpsertRequest request, AppDbContext db) =>
        {
            if (!TryValidate(request, out var error))
            {
                return Results.BadRequest(new { message = error });
            }

            var tree = await db.Trees.FindAsync(id);
            if (tree is null)
            {
                return Results.NotFound();
            }

            var graftStatus = ResolveGraftStatus(request.IsGrafted, request.GraftStatus);

            tree.Species = request.Species.Trim();
            tree.Variety = request.Variety.Trim();
            tree.Rootstock = request.Rootstock?.Trim();
            tree.Scion = request.Scion?.Trim();
            tree.Location = request.Location?.Trim();
            tree.DatePlanted = request.DatePlanted == default ? tree.DatePlanted : request.DatePlanted;
            tree.IsGrafted = request.IsGrafted;
            tree.GraftStatus = graftStatus;
            tree.Status = request.Status;

            await db.SaveChangesAsync();

            return Results.Ok(tree);
        });

        group.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var tree = await db.Trees.FindAsync(id);
            if (tree is null)
            {
                return Results.NotFound();
            }

            db.Trees.Remove(tree);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });

        return app;
    }

    private static bool TryValidate(TreeUpsertRequest request, out string error)
    {
        if (string.IsNullOrWhiteSpace(request.Species))
        {
            error = "Species is required.";
            return false;
        }

        if (string.IsNullOrWhiteSpace(request.Variety))
        {
            error = "Variety is required.";
            return false;
        }

        error = string.Empty;
        return true;
    }

    private static GraftStatus ResolveGraftStatus(bool isGrafted, GraftStatus graftStatus)
    {
        if (!isGrafted)
        {
            return GraftStatus.None;
        }

        return graftStatus == GraftStatus.None ? GraftStatus.Pending : graftStatus;
    }
}
