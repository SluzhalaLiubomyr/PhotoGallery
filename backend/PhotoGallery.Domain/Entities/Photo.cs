namespace PhotoGallery.Domain.Entities;

public class Photo
{
    public Guid Id { get; set; }

    public string FileName { get; set; } = null!;
    public string FilePath { get; set; } = null!;

    public Guid AlbumId { get; set; }

    public Album Album { get; set; } = null!;

    public string UserId { get; set; } = null!;
    public ICollection<PhotoReaction> Reactions { get; set; }
        = new List<PhotoReaction>();
}