namespace PhotoGallery.Domain.Entities;

public class Album
{
    public Guid Id { get; set; }

    public string Title { get; set; } = null!;

    public string UserId { get; set; } = null!;

    public ICollection<Photo> Photos { get; set; } = new List<Photo>();
}