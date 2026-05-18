using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhotoGallery.Application.Albums.DTOs;
using PhotoGallery.Domain.Entities;
using PhotoGallery.Infrastructure.Persistence;

namespace PhotoGallery.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlbumsController : ControllerBase
{
    private readonly AppDbContext _context;

    public AlbumsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/albums?page=1
    [HttpGet]
    public async Task<IActionResult> GetAll(int page = 1)
    {
        const int pageSize = 5;

        var totalCount = await _context.Albums.CountAsync();

        var albums = await _context.Albums
            .Include(a => a.Photos)
            .OrderByDescending(a => a.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new
            {
                a.Id,
                a.Title,
                CoverImage = a.Photos
                    .Select(p => p.FilePath)
                    .FirstOrDefault()
            })
            .ToListAsync();

        return Ok(new
        {
            CurrentPage = page,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            Items = albums
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetAlbumById(Guid id)
    {
        var album = await _context.Albums
            .FirstOrDefaultAsync(a => a.Id == id);

        if (album == null)
            return NotFound();

        return Ok(album);
    }

    // GET: api/albums/my
    [Authorize]
    [HttpGet("my")]
    public async Task<IActionResult> MyAlbums(int page = 1, int pageSize = 5)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var query = _context.Albums
            .AsNoTracking()
            .Where(a => a.UserId == userId);

        var totalCount = await query.CountAsync();

        var albums = await query
            .OrderByDescending(a => a.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new MyAlbumDto
            {
                Id = a.Id,
                Title = a.Title,

                CoverImage = a.Photos
                    .OrderBy(p => p.Id)
                    .Select(p => p.FilePath)
                    .FirstOrDefault(),

                PhotoCount = a.Photos.Count()
            })
            .ToListAsync();

        return Ok(new
        {
            currentPage = page,
            totalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            items = albums
        });
    }

    // POST: api/albums
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAlbumDto dto)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var album = new Album
        {
            Id = Guid.NewGuid(),
            Title = dto.Title,
            UserId = userId!
        };

        _context.Albums.Add(album);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            currentPage = 1,
            totalPages = 1,
            items = album
        });
    }

    // DELETE: api/albums/{id}
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId == null)
            return Unauthorized();

        var isAdmin = User.IsInRole("Admin");

        var album = await _context.Albums
            .FirstOrDefaultAsync(a => a.Id == id);

        if (album == null)
        {
            return NotFound();
        }

        // owner or admin only
        if (album.UserId != userId && !isAdmin)
            return Forbid();

        _context.Albums.Remove(album);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}