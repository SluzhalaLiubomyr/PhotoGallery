using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PhotoGallery.Application.Albums.DTOs
{
    public class MyAlbumDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = null!;
        public string? CoverImage { get; set; }
        public int PhotoCount { get; set; }
    }
}
