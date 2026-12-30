using System.ComponentModel.DataAnnotations;

namespace tsetRESTAPI.Models
{
    public class dtoOrders
    {
        public int orderId { get; set; }
        public DateTime OrderDate { get; set; }
        public ICollection<dtoOrderItems> items { get; set; } = new List<dtoOrderItems>();
        public decimal? total { get; set; }
        public string? status { get; set; }
    }

    public class dtoOrderItems
    {
        [Range(1, int.MaxValue)]
        public int itemsId { get; set; }
        public string? itemName { get; set; }
        public decimal price { get; set; }
        [Range(1, 10000)]
        public int? quantity { get; set; } = 1;
    }

    public class OrderStatusInput
    {
        [Required]
        public string status { get; set; } = "";
    }
}
