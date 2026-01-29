using System.Text.Json;
using HomesteadManager.Api.Models;

namespace HomesteadManager.Api.Data;

public static class SeedData
{
    public static void Seed(AppDbContext db, string contentRootPath)
    {
        if (db.Trees.Any() || db.HarvestLogs.Any())
        {
            return;
        }

        var seedFile = TryLoadSeedFile(contentRootPath);
        var trees = seedFile?.Trees is { Count: > 0 }
            ? seedFile.Trees.Select(MapTreeSeed).ToList()
            : BuildDefaultTrees();

        db.Trees.AddRange(trees);

        var logs = seedFile?.HarvestLogs is { Count: > 0 }
            ? seedFile.HarvestLogs.Select(MapHarvestSeed).ToList()
            : BuildDefaultHarvestLogs();

        db.HarvestLogs.AddRange(logs);
        db.SaveChanges();
    }

    private static SeedFile? TryLoadSeedFile(string contentRootPath)
    {
        var filePath = Path.Combine(contentRootPath, "App_Data", "seed.json");
        if (!File.Exists(filePath))
        {
            return null;
        }

        try
        {
            var json = File.ReadAllText(filePath);
            return JsonSerializer.Deserialize<SeedFile>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }
        catch
        {
            return null;
        }
    }

    private static Tree MapTreeSeed(SeedTree seed)
    {
        var status = Enum.TryParse<TreeStatus>(seed.Status, true, out var parsedStatus)
            ? parsedStatus
            : TreeStatus.Nursery;
        var graftStatus = Enum.TryParse<GraftStatus>(seed.GraftStatus, true, out var parsedGraft)
            ? parsedGraft
            : GraftStatus.None;

        return new Tree
        {
            Species = seed.Species.Trim(),
            Variety = seed.Variety.Trim(),
            Rootstock = string.IsNullOrWhiteSpace(seed.Rootstock) ? null : seed.Rootstock.Trim(),
            Scion = string.IsNullOrWhiteSpace(seed.Scion) ? null : seed.Scion.Trim(),
            Location = string.IsNullOrWhiteSpace(seed.Location) ? null : seed.Location.Trim(),
            DatePlanted = seed.DatePlanted == default ? DateTime.Today : seed.DatePlanted,
            IsGrafted = seed.IsGrafted,
            GraftStatus = seed.IsGrafted ? graftStatus : GraftStatus.None,
            Status = status
        };
    }

    private static HarvestLog MapHarvestSeed(SeedHarvest seed) =>
        new()
        {
            HarvestDate = seed.HarvestDate == default ? DateTime.Today : seed.HarvestDate,
            ItemName = seed.ItemName.Trim(),
            Quantity = seed.Quantity,
            Unit = string.IsNullOrWhiteSpace(seed.Unit) ? "Count" : seed.Unit.Trim(),
            Notes = string.IsNullOrWhiteSpace(seed.Notes) ? null : seed.Notes.Trim()
        };

    private static List<Tree> BuildDefaultTrees() =>
        new()
        {
            new()
            {
                Species = "Apple",
                Variety = "Wolf River",
                Rootstock = "M.111",
                Scion = "Wolf River",
                Location = "Nursery Row A1",
                DatePlanted = new DateTime(2024, 4, 15),
                IsGrafted = true,
                GraftStatus = GraftStatus.Successful,
                Status = TreeStatus.Nursery
            },
            new()
            {
                Species = "Apple",
                Variety = "Honeycrisp",
                Rootstock = "M.26",
                Scion = "Honeycrisp",
                Location = "Nursery Row A2",
                DatePlanted = new DateTime(2024, 5, 1),
                IsGrafted = true,
                GraftStatus = GraftStatus.Pending,
                Status = TreeStatus.Nursery
            },
            new()
            {
                Species = "Pear",
                Variety = "Kieffer",
                Rootstock = "OHxF 97",
                Scion = "Kieffer",
                Location = "Orchard Block 1",
                DatePlanted = new DateTime(2023, 10, 10),
                IsGrafted = true,
                GraftStatus = GraftStatus.Successful,
                Status = TreeStatus.Field
            },
            new()
            {
                Species = "Black Walnut",
                Variety = "Eastern",
                Location = "Windbreak North",
                DatePlanted = new DateTime(2022, 3, 20),
                IsGrafted = false,
                GraftStatus = GraftStatus.None,
                Status = TreeStatus.Field
            },
            new()
            {
                Species = "Peach",
                Variety = "Reliance",
                Rootstock = "Lovell",
                Scion = "Reliance",
                Location = "Orchard Block 2",
                DatePlanted = new DateTime(2024, 4, 22),
                IsGrafted = true,
                GraftStatus = GraftStatus.Successful,
                Status = TreeStatus.Field
            },
            new()
            {
                Species = "Plum",
                Variety = "Methley",
                Rootstock = "Myrobalan",
                Scion = "Methley",
                Location = "Nursery Row B1",
                DatePlanted = new DateTime(2024, 4, 18),
                IsGrafted = true,
                GraftStatus = GraftStatus.Failed,
                Status = TreeStatus.Dead
            },
            new()
            {
                Species = "Chestnut",
                Variety = "Dunstan",
                Location = "Hillside South",
                DatePlanted = new DateTime(2023, 9, 5),
                IsGrafted = false,
                GraftStatus = GraftStatus.None,
                Status = TreeStatus.Field
            },
            new()
            {
                Species = "Apple",
                Variety = "Arkansas Black",
                Rootstock = "G.890",
                Scion = "Arkansas Black",
                Location = "Nursery Row C2",
                DatePlanted = new DateTime(2024, 5, 9),
                IsGrafted = true,
                GraftStatus = GraftStatus.Pending,
                Status = TreeStatus.Nursery
            }
        };

    private static List<HarvestLog> BuildDefaultHarvestLogs()
    {
        var logs = new List<HarvestLog>();
        var rng = new Random(42);
        var startMonth = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1).AddMonths(-11);

        for (var i = 0; i < 12; i++)
        {
            var month = startMonth.AddMonths(i);
            logs.Add(new HarvestLog
            {
                HarvestDate = month.AddDays(6),
                ItemName = "Eggs",
                Quantity = rng.Next(48, 132),
                Unit = "Count",
                Notes = i % 3 == 0 ? "Cold snap slowed production" : null
            });

            logs.Add(new HarvestLog
            {
                HarvestDate = month.AddDays(12),
                ItemName = "Black Walnuts",
                Quantity = rng.Next(12, 42),
                Unit = "Lbs",
                Notes = i % 4 == 0 ? "Heavy rain during harvest" : null
            });

            if (i % 2 == 0)
            {
                logs.Add(new HarvestLog
                {
                    HarvestDate = month.AddDays(18),
                    ItemName = "Mixed Produce",
                    Quantity = rng.Next(18, 55),
                    Unit = "Lbs",
                    Notes = "Garden beds A-D"
                });
            }
        }

        return logs;
    }

    private sealed class SeedFile
    {
        public List<SeedTree> Trees { get; init; } = new();
        public List<SeedHarvest> HarvestLogs { get; init; } = new();
    }

    private sealed class SeedTree
    {
        public string Species { get; init; } = string.Empty;
        public string Variety { get; init; } = string.Empty;
        public string? Rootstock { get; init; }
        public string? Scion { get; init; }
        public string? Location { get; init; }
        public DateTime DatePlanted { get; init; }
        public bool IsGrafted { get; init; }
        public string GraftStatus { get; init; } = "None";
        public string Status { get; init; } = "Nursery";
    }

    private sealed class SeedHarvest
    {
        public DateTime HarvestDate { get; init; }
        public string ItemName { get; init; } = string.Empty;
        public double Quantity { get; init; }
        public string Unit { get; init; } = "Count";
        public string? Notes { get; init; }
    }
}
