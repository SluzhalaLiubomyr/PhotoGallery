using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhotoGallery.API.Models;
using PhotoGallery.Domain.Entities;
using PhotoGallery.Infrastructure.Persistence;
using System.Linq;
using System.Security.Claims;

namespace PhotoGallery.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PhotosController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    public PhotosController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }



    [Authorize]
    [HttpPost("upload/{albumId}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Upload(Guid albumId, IFormFile file)
    {

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var album = await _context.Albums
            .FirstOrDefaultAsync(a => a.Id == albumId);

        if (album == null)
            return NotFound("Album not found");

        if (album.UserId != userId)
            return Forbid();

        if (file == null || file.Length == 0)
            return BadRequest("Invalid file");

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };

        var ext = Path.GetExtension(file.FileName).ToLower();

        if (!allowedExtensions.Contains(ext))
            return BadRequest("Invalid file type");

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "wwwroot",
            "uploads");

        if (!Directory.Exists(uploadsFolder))
            Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}{ext}";

        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var photo = new Photo
        {
            Id = Guid.NewGuid(),
            FileName = fileName,
            FilePath = $"/uploads/{fileName}",
            AlbumId = albumId,
            UserId = userId
        };

        _context.Photos.Add(photo);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            photo.Id,
            photo.FilePath
        });
    }

    [Authorize]
    [HttpPost("{photoId}/react")]
    public async Task<IActionResult> React(Guid photoId, bool isLike)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var photo = await _context.Photos
            .Include(p => p.Reactions)
            .FirstOrDefaultAsync(p => p.Id == photoId);

        if (photo == null)
            return NotFound();

        var existing = photo.Reactions
            .FirstOrDefault(r => r.UserId == userId);

        if (existing == null)
        {
            _context.PhotoReactions.Add(new PhotoReaction
            {
                Id = Guid.NewGuid(),
                PhotoId = photoId,
                UserId = userId!,
                IsLike = isLike
            });
        }
        else
        {
            existing.IsLike = isLike;
        }

        await _context.SaveChangesAsync();

        return Ok();
    }


    [HttpGet("album/{albumId}")]
    public async Task<IActionResult> GetPhotos(Guid albumId, int page = 1)
    {
        const int pageSize = 5;

        var total = await _context.Photos
            .Where(p => p.AlbumId == albumId)
            .CountAsync();

        var photos = await _context.Photos
            .Where(p => p.AlbumId == albumId)
            .Include(p => p.Reactions)
            .OrderByDescending(p => p.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.FilePath,
                Likes = p.Reactions.Count(r => r.IsLike),
                Dislikes = p.Reactions.Count(r => !r.IsLike)
            })
            .ToListAsync();

        return Ok(new
        {
            CurrentPage = page,
            TotalPages = (int)Math.Ceiling(total / (double)pageSize),
            Items = photos
        });
    }
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var isAdmin = User.IsInRole("Admin");

        var photo = await _context.Photos
            .FirstOrDefaultAsync(p => p.Id == id);

        if (photo == null)
            return NotFound();

        if (!isAdmin && photo.UserId != userId)
            return Forbid();

        _context.Photos.Remove(photo);
        await _context.SaveChangesAsync();

        return Ok();
    }

}
