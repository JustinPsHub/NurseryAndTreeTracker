namespace HomesteadManager.Api.Dtos;

public record HarvestLogUpsertRequest(
    DateTime HarvestDate,
    string ItemName,
    double Quantity,
    string Unit,
    string? Notes
);
