using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Runtime.Serialization;
using System.Text.Json.Serialization;
using tsetRESTAPI.Data.Modes;

namespace TestRESTAPI.Data.Models
{
    public class OrderItem
    {


        [Key]
        public int Id { get; set; }
        [ForeignKey(nameof(orders))]
        public int orderId { get; set; }

        [JsonIgnore]
        [IgnoreDataMember]
        public virtual Order? orders { get; set; }
        [ForeignKey(nameof(Items))]
        public int ItemId { get; set; }

        [JsonIgnore]
        [IgnoreDataMember]
        public virtual Item? Items { get; set; }

        [Required]
        public decimal Price { get; set; }
        public int? Quantity { get; set; } = 1;
        [MaxLength(100)]
        public string? ProductName { get; set; }
    }
}
