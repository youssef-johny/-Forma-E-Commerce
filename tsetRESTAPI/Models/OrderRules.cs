using TestRESTAPI.Data.Models;

namespace tsetRESTAPI.Models
{
    public static class OrderRules
    {
        public static string? ValidateLines(ICollection<dtoOrderItems>? lines)
        {
            if (lines is null || lines.Count == 0 || lines.Count > 100)
                return "An order must contain between 1 and 100 items.";
            if (lines.Any(x => x is null || x.itemsId <= 0 || x.quantity is null or < 1 or > 10000))
                return "Each line must have a valid product ID and quantity.";
            if (lines.Select(x => x.itemsId).Distinct().Count() != lines.Count)
                return "Duplicate product IDs are not allowed. Use quantity instead.";
            return null;
        }

        public static bool CanTransition(OrderStatus? current, OrderStatus next) => (current, next) switch
        {
            (null, OrderStatus.Pending) => true,
            (OrderStatus.Pending, OrderStatus.Confirmed or OrderStatus.Cancelled) => true,
            (OrderStatus.Confirmed, OrderStatus.Shipped or OrderStatus.Cancelled) => true,
            (OrderStatus.Shipped, OrderStatus.Delivered) => true,
            _ => current == next && current.HasValue && Enum.IsDefined(current.Value)
        };

        public static decimal? CalculateTotal(IEnumerable<dtoOrderItems> lines)
        {
            var items = lines.ToArray();
            return items.Any(x => x.quantity is null) ? null : items.Sum(x => x.price * x.quantity!.Value);
        }
    }
}
