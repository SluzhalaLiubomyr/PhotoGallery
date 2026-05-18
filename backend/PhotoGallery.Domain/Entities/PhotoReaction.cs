namespace PhotoGallery.Domain.Entities;

public class PhotoReaction
{
	public Guid Id { get; set; }

	public Guid PhotoId { get; set; }

	public Photo Photo { get; set; } = null!;

    public string UserId { get; set; } = null!;

    public bool IsLike { get; set; }
}