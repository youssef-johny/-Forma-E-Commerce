using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
namespace tsetRESTAPI.Data.Modes
{
    public class Category
    {
        [Key]
        public int Id { get; set; }
        [MaxLength(50)]
        public string Name { get; set; } = "";
        public string? notes { get; set; }
        public virtual List<Item> Items { get; set; } = new();
    }
}
