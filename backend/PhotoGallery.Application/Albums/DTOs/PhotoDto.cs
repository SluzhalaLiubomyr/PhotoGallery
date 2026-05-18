using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PhotoGallery.Application.Albums.DTOs
{
    public class PhotoDto
    {
        public Guid Id { get; set; }
        public string FilePath { get; set; }
    }
}
