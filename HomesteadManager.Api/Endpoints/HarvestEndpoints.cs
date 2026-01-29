using HomesteadManager.Api.Data;
using HomesteadManager.Api.Dtos;
using HomesteadManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HomesteadManager.Api.Endpoints;

public static class HarvestEndpoints
{
    public static IEndpointRouteBuilder MapHarvestEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/harvests")
            .WithTags("Harvests");

        group.MapGet("/", async (AppDbContext db) =>
            await db.HarvestLogs
                .OrderByDescending(log => log.HarvestDate)
                .ThenByDescending(log => log.CreatedAt)
                .ToListAsync());

        group.MapGet("/recent", async (int? take, AppDbContext db) =>
        {
            var size = take is null or <= 0 ? 5 : Math.Min(20, take.Value);
            var items = await db.HarvestLogs
                .OrderByDescending(log => log.HarvestDate)
                .ThenByDescending(log => log.CreatedAt)
                .Take(size)
                .ToListAsync();

            return Results.Ok(items);
        });

        group.MapGet("/series", async (string? item, int? months, AppDbContext db) =>
        {
            var itemName = string.IsNullOrWhiteSpace(item) ? "Eggs" : item.Trim();
            var span = months is null or <= 0 ? 12 : Math.Clamp(months.Value, 3, 24);

            var startMonth = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1).AddMonths(-span + 1);

            var grouped = await db.HarvestLogs
                .Where(log => log.ItemName == itemName && log.HarvestDate >= startMonth)
                .GroupBy(log => new { log.HarvestDate.Year, log.HarvestDate.Month })
                .Select(group => new
                {
                    group.Key.Year,
                    group.Key.Month,
                    total = group.Sum(entry => entry.Quantity)
                })
                .ToListAsync();

            var unit = await db.HarvestLogs
                .Where(log => log.ItemName == itemName)
                .OrderByDescending(log => log.HarvestDate)
                .Select(log => log.Unit)
                .FirstOrDefaultAsync() ?? "Count";

            var points = Enumerable.Range(0, span)
                .Select(offset =>
                {
                    var month = startMonth.AddMonths(offset);
                    var match = grouped.FirstOrDefault(entry => entry.Year == month.Year && entry.Month == month.Month);
                    return new
                    {
                        month = month.ToString("MMM yyyy"),
                        total = match?.total ?? 0
                    };
                })
                .ToList();

            return Results.Ok(new
            {
                item = itemName,
                unit,
                points
            });
        });

        group.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
            var log = await db.HarvestLogs.FindAsync(id);
            return log is null ? Results.NotFound() : Results.Ok(log);
        });

        group.MapPost("/", async (HarvestLogUpsertRequest request, AppDbContext db) =>
        {
            if (!TryValidate(request, out var error))
            {
                return Results.BadRequest(new { message = error });
            }

            var log = new HarvestLog
            {
                HarvestDate = request.HarvestDate == default ? DateTime.Today : request.HarvestDate,
                ItemName = request.ItemName.Trim(),
                Quantity = request.Quantity,
                Unit = request.Unit.Trim(),
                Notes = request.Notes?.Trim()
            };

            db.HarvestLogs.Add(log);
            await db.SaveChangesAsync();

            return Results.Created($"/api/harvests/{log.Id}", log);
        });

        group.MapPut("/{id:int}", async (int id, HarvestLogUpsertRequest request, AppDbContext db) =>
        {
            if (!TryValidate(request, out var error))
            {
                return Results.BadRequest(new { message = error });
            }

            var log = await db.HarvestLogs.FindAsync(id);
            if (log is null)
            {
                return Results.NotFound();
            }

            log.HarvestDate = request.HarvestDate == default ? log.HarvestDate : request.HarvestDate;
            log.ItemName = request.ItemName.Trim();
            log.Quantity = request.Quantity;
            log.Unit = request.Unit.Trim();
            log.Notes = request.Notes?.Trim();

            await db.SaveChangesAsync();

            return Results.Ok(log);
        });

        group.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var log = await db.HarvestLogs.FindAsync(id);
            if (log is null)
            {
                return Results.NotFound();
            }

            db.HarvestLogs.Remove(log);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });

        return app;
    }

    private static bool TryValidate(HarvestLogUpsertRequest request, out string error)
    {
        if (string.IsNullOrWhiteSpace(request.ItemName))
        {
            error = "Item name is required.";
            return false;
        }

        if (request.Quantity <= 0)
        {
            error = "Quantity must be greater than zero.";
            return false;
        }

        if (string.IsNullOrWhiteSpace(request.Unit))
        {
            error = "Unit is required.";
            return false;
        }

        error = string.Empty;
        return true;
    }
}
