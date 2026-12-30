using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using TestRESTAPI.Data.Models;
using tsetRESTAPI.Data.Modes;
namespace tsetRESTAPI.Data
{
    public class AppDbContext : IdentityDbContext<AppUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {

        }
        public DbSet<Category> Categories { get; set; }

        public DbSet<Item> Items { get; set; }

        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Order>()
                .HasOne(x => x.Customer).WithMany()
                .HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<OrderItem>()
                .HasOne(x => x.Items).WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.ItemId).OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<Item>().Property(x => x.Price).HasPrecision(18, 2);
            modelBuilder.Entity<OrderItem>().Property(x => x.Price).HasPrecision(18, 2);
        }
    }
}
