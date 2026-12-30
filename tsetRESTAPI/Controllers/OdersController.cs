using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestRESTAPI.Data.Models;
using tsetRESTAPI.Data;
using tsetRESTAPI.Models;

namespace tsetRESTAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OdersController(AppDbContext db) : ControllerBase
    {
        [HttpGet("one/{orderId:int}")]
        public async Task<IActionResult> GetOrderById(int orderId, CancellationToken ct)
        {
            var order = await OrderQuery().SingleOrDefaultAsync(x => x.id == orderId, ct);
            return order is null ? NotFound() : Ok(ToDto(order));
        }

        [HttpGet("[action]/{itemId:int}")]
        public async Task<IActionResult> GetOrderItemById(int itemId, CancellationToken ct)
        {
            var item = await db.OrderItems.AsNoTracking().Where(x => x.Id == itemId)
                .Select(x => new { x.Id, x.orderId, x.ItemId, itemName = x.ProductName, x.Price, x.Quantity }).SingleOrDefaultAsync(ct);
            return item is null ? NotFound() : Ok(item);
        }

        [HttpGet]
        public async Task<IActionResult> GetAllOrders([FromQuery] PageOptions page, CancellationToken ct)
        {
            var query = OrderQuery();
            var orders = await (page.Sort == "oldest" ? query.OrderBy(x => x.id) : query.OrderByDescending(x => x.id))
                .Skip((page.Page - 1) * page.PageSize).Take(page.PageSize).ToListAsync(ct);
            return Ok(orders.Select(ToDto));
        }

        [HttpPost]
        public async Task<IActionResult> AddOrders([FromBody] dtoOrders order, CancellationToken ct)
        {
            var error = OrderRules.ValidateLines(order.items);
            if (error is not null) return Problem(detail: error, statusCode: StatusCodes.Status400BadRequest);
            var ids = order.items.Select(x => x.itemsId).ToArray();
            var products = await db.Items.AsNoTracking().Where(x => ids.Contains(x.Id))
                .Select(x => new { x.Id, x.Name, x.Price, x.isActive }).ToDictionaryAsync(x => x.Id, ct);
            if (products.Count != ids.Length || products.Values.Any(x => !x.isActive))
                return Problem(detail: "One or more products are missing or inactive.", statusCode: StatusCodes.Status400BadRequest);

            var entity = new Order { CreatedDate = DateTime.UtcNow, Status = OrderStatus.Pending, ordersItem = new List<OrderItem>() };
            foreach (var line in order.items)
            {
                var product = products[line.itemsId];
                entity.ordersItem.Add(new OrderItem { ItemId = product.Id, ProductName = product.Name,
                    Price = product.Price, Quantity = line.quantity });
            }
            db.Orders.Add(entity);
            await db.SaveChangesAsync(ct);
            return CreatedAtAction(nameof(GetOrderById), new { orderId = entity.id }, ToDto(entity));
        }

        [HttpPatch("{orderId:int}/status")]
        public async Task<IActionResult> UpdateStatus(int orderId, [FromBody] OrderStatusInput input, CancellationToken ct)
        {
            if (!Enum.TryParse<OrderStatus>(input.status, true, out var next) || !Enum.IsDefined(next))
                return Problem(detail: "Unknown order status.", statusCode: StatusCodes.Status400BadRequest);
            var order = await db.Orders.FindAsync([orderId], ct);
            if (order is null) return NotFound();
            if (!OrderRules.CanTransition(order.Status, next)) return Problem(detail: "This status transition is not allowed.", statusCode: StatusCodes.Status409Conflict);
            order.Status = next;
            await db.SaveChangesAsync(ct);
            return NoContent();
        }

        private IQueryable<Order> OrderQuery() => db.Orders.AsNoTracking().Include(x => x.ordersItem);

        private static dtoOrders ToDto(Order order)
        {
            var dto = new dtoOrders { orderId = order.id, OrderDate = order.CreatedDate, status = order.Status?.ToString() };
            foreach (var line in order.ordersItem ?? Array.Empty<OrderItem>())
                dto.items.Add(new dtoOrderItems { itemsId = line.ItemId, itemName = line.ProductName, price = line.Price, quantity = line.Quantity });
            dto.total = OrderRules.CalculateTotal(dto.items);
            return dto;
        }
    }
}
