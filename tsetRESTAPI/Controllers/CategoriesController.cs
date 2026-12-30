using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using tsetRESTAPI.Data;
using tsetRESTAPI.Data.Modes;
using tsetRESTAPI.Models;

namespace tsetRESTAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController(AppDbContext db) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetCategories([FromQuery] PageOptions page, CancellationToken ct)
        {
            var query = db.Categories.AsNoTracking();
            if (!string.IsNullOrWhiteSpace(page.Search))
                query = query.Where(x => x.Name.Contains(page.Search));
            query = page.Sort == "name" ? query.OrderBy(x => x.Name).ThenBy(x => x.Id) : query.OrderBy(x => x.Id);
            return Ok(await query.Skip((page.Page - 1) * page.PageSize).Take(page.PageSize)
                .Select(x => new { x.Id, x.Name, x.notes }).ToListAsync(ct));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCategories(int id, CancellationToken ct)
        {
            var category = await db.Categories.AsNoTracking().Where(x => x.Id == id)
                .Select(x => new { x.Id, x.Name, x.notes }).SingleOrDefaultAsync(ct);
            return category is null ? NotFound() : Ok(category);
        }

        [HttpPost]
        public async Task<IActionResult> AddCategory([FromQuery] string category, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(category) || category.Length > 50)
                return Problem(detail: "Category name must contain 1 to 50 characters.", statusCode: StatusCodes.Status400BadRequest);
            var entity = new Category { Name = category.Trim() };
            db.Categories.Add(entity);
            await db.SaveChangesAsync(ct);
            return CreatedAtAction(nameof(GetCategories), new { id = entity.Id }, new { entity.Id, entity.Name, entity.notes });
        }

        [HttpPut]
        public async Task<IActionResult> UpdateCategory([FromBody] CategoryInput category, CancellationToken ct)
        {
            var entity = await db.Categories.FindAsync([category.Id], ct);
            if (entity is null) return NotFound();
            entity.Name = category.Name;
            entity.notes = category.notes;
            await db.SaveChangesAsync(ct);
            return Ok(new { entity.Id, entity.Name, entity.notes });
        }

        [HttpPatch("{id:int}")]
        public async Task<IActionResult> UpdateCategoryPatch(int id, [FromBody] JsonPatchDocument<CategoryPatch> patch, CancellationToken ct)
        {
            var entity = await db.Categories.FindAsync([id], ct);
            if (entity is null) return NotFound();
            var input = new CategoryPatch { Name = entity.Name, notes = entity.notes };
            patch.ApplyTo(input, ModelState);
            if (!ModelState.IsValid || !TryValidateModel(input)) return ValidationProblem(ModelState);
            entity.Name = input.Name;
            entity.notes = input.notes;
            await db.SaveChangesAsync(ct);
            return Ok(new { entity.Id, entity.Name, entity.notes });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> RemoveCategory(int id, CancellationToken ct)
        {
            var entity = await db.Categories.FindAsync([id], ct);
            if (entity is null) return NotFound();
            if (await db.Items.AnyAsync(x => x.CategoryId == id, ct))
                return Problem(detail: "Move or remove the category's items first.", statusCode: StatusCodes.Status409Conflict);
            db.Categories.Remove(entity);
            await db.SaveChangesAsync(ct);
            return NoContent();
        }
    }
}
