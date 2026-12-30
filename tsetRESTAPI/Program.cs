using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using tsetRESTAPI.Data;
using tsetRESTAPI.Data.Modes;
using tsetRESTAPI.Extentions;
namespace tsetRESTAPI
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            builder.Services.AddDbContext<AppDbContext>(op =>
                op.UseLazyLoadingProxies().UseSqlServer(builder.Configuration.GetConnectionString("myCon")));

            builder.Services.AddIdentity<AppUser , IdentityRole>().AddEntityFrameworkStores<AppDbContext>();


            builder.Services.AddControllers().AddNewtonsoftJson();
            builder.Services.AddProblemDetails();
            builder.Services.AddHealthChecks();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddSwaggerGenJwtAuth();

            builder.Services.AddCustomJwtAuth(builder.Configuration);

            var app = builder.Build();
            app.UseExceptionHandler();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseHttpsRedirection();

            app.UseAuthentication();
            app.UseAuthorization();


            app.MapControllers();
            app.MapHealthChecks("/health");

            app.Run();
        }
    }
}
