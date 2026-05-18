using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PhotoGallery.Domain.Entities;
using PhotoGallery.Infrastructure.Identity;
using System.Reflection.Emit;

namespace PhotoGallery.Infrastructure.Persistence;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Album> Albums => Set<Album>();

    public DbSet<Photo> Photos => Set<Photo>();

    public DbSet<PhotoReaction> PhotoReactions => Set<PhotoReaction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Album → Photo
        modelBuilder.Entity<Photo>()
            .HasOne(p => p.Album)
            .WithMany(a => a.Photos)
            .HasForeignKey(p => p.AlbumId)
            .OnDelete(DeleteBehavior.Cascade);

        // Photo → Reaction
        modelBuilder.Entity<PhotoReaction>()
            .HasOne(r => r.Photo)
            .WithMany(p => p.Reactions)
            .HasForeignKey(r => r.PhotoId)
            .OnDelete(DeleteBehavior.Cascade);

        // важливо: унікальність реакції на фото від користувача
        modelBuilder.Entity<PhotoReaction>()
            .HasIndex(r => new { r.PhotoId, r.UserId })
            .IsUnique();
    }
}