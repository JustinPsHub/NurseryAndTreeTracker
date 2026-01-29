using System.ComponentModel.DataAnnotations;

namespace HomesteadManager.Api.Models;

public class HarvestLog
{
    public int Id { get; set; }

    public DateTime HarvestDate { get; set; }

    [MaxLength(100)]
    public string ItemName { get; set; } = string.Empty;

    public double Quantity { get; set; }

    [MaxLength(40)]
    public string Unit { get; set; } = "Count";

    [MaxLength(400)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
