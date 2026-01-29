using HomesteadManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HomesteadManager.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Tree> Trees => Set<Tree>();
    public DbSet<HarvestLog> HarvestLogs => Set<HarvestLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Tree>()
            .Property(tree => tree.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Tree>()
            .Property(tree => tree.GraftStatus)
            .HasConversion<string>();

        modelBuilder.Entity<Tree>()
            .Property(tree => tree.Species)
            .HasMaxLength(100);

        modelBuilder.Entity<Tree>()
            .Property(tree => tree.Variety)
            .HasMaxLength(100);

        modelBuilder.Entity<Tree>()
            .Property(tree => tree.Rootstock)
            .HasMaxLength(100);

        modelBuilder.Entity<Tree>()
            .Property(tree => tree.Scion)
            .HasMaxLength(100);

        modelBuilder.Entity<HarvestLog>()
            .Property(log => log.ItemName)
            .HasMaxLength(100);

        modelBuilder.Entity<HarvestLog>()
            .Property(log => log.Unit)
            .HasMaxLength(40);

        modelBuilder.Entity<HarvestLog>()
            .Property(log => log.Notes)
            .HasMaxLength(400);
    }
}
