using System.ComponentModel.DataAnnotations;

namespace tsetRESTAPI.Models
{
    public class mdlItem
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = "";
        [Range(typeof(decimal), "0.01", "9999999999999999.99")]
        public decimal Price { get; set; }
        [MaxLength(2000)]
        public string? Notes { get; set; }
        public IFormFile? Image { get; set; }
        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }
        public bool? isActive { get; set; }
    }

    public class ItemActivation
    {
        public bool isActive { get; set; }
    }
}
