using HomesteadManager.Api.Models;

namespace HomesteadManager.Api.Dtos;

public record TreeUpsertRequest(
    string Species,
    string Variety,
    string? Rootstock,
    string? Scion,
    string? Location,
    DateTime DatePlanted,
    bool IsGrafted,
    GraftStatus GraftStatus,
    TreeStatus Status
);
