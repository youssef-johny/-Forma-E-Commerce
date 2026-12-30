using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Runtime.Serialization;
using System.Text.Json.Serialization;
using TestRESTAPI.Data.Models;
namespace tsetRESTAPI.Data.Modes
{
    public class Item
    {
        [Key]
        public int Id { get; set; }
        [MaxLength(100)]
        public string Name  { get; set; } = "";
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price  { get; set; }
        public string? Notes { get; set; }
        public byte[]? Image { get; set; }

        [ForeignKey(nameof(category))]
        public int CategoryId { get; set; }

        [JsonIgnore]
        public virtual Category category { get; set; } = null!;
        public bool isActive { get; set; }

        [JsonIgnore]
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}
