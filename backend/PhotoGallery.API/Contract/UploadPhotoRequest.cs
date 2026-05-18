namespace PhotoGallery.API.Models
{
    public class UploadPhotoRequest
    {
        public IFormFile File { get; set; } = default!;
    }
}
