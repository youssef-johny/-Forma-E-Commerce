using System.ComponentModel.DataAnnotations;

namespace tsetRESTAPI.Models
{
    public class CategoryInput
    {
        public int Id { get; set; }
        [Required, MaxLength(50)]
        public string Name { get; set; } = "";
        [MaxLength(2000)]
        public string? notes { get; set; }
    }

    public class CategoryPatch
    {
        [Required, MaxLength(50)]
        public string Name { get; set; } = "";
        [MaxLength(2000)]
        public string? notes { get; set; }
    }

    public class PageOptions
    {
        [Range(1, 1000000)]
        public int Page { get; set; } = 1;
        [Range(1, 100)]
        public int PageSize { get; set; } = 50;
        public string? Search { get; set; }
        public string? Sort { get; set; }
    }
}
