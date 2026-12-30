using Stripe;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using tsetRESTAPI.Data.Modes;

namespace TestRESTAPI.Data.Models
{
    public class Order
    {
        [Key]
        public int id { get; set; }
        public DateTime CreatedDate { get; set; }
        public OrderStatus? Status { get; set; } = OrderStatus.Pending;
        public string? CustomerId { get; set; }
        public virtual AppUser? Customer { get; set; }

        public virtual ICollection<OrderItem>? ordersItem { get; set; }
    }

}
