using System.ComponentModel.DataAnnotations;

namespace HomesteadManager.Api.Models;

public class Tree
{
    public int Id { get; set; }

    [MaxLength(100)]
    public string Species { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Variety { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? Rootstock { get; set; }

    [MaxLength(100)]
    public string? Scion { get; set; }

    [MaxLength(120)]
    public string? Location { get; set; }

    public DateTime DatePlanted { get; set; }

    public bool IsGrafted { get; set; }

    public GraftStatus GraftStatus { get; set; }

    public TreeStatus Status { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
