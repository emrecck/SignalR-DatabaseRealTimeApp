using Backend.Subscription;
using ECommerceRealtime.Api.Hubs;
using ECommerceRealtime.Api.Repository;
using ECommerceRealtime.Api.Subscription.Middleware;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactCorsPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddSignalR();
builder.Services.AddDbContext<EcommerceRealtimeDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    options.UseSqlServer(connectionString);
});
builder.Services.AddSingleton<DatabaseSubscription<Product>>();
builder.Services.AddSingleton<DatabaseSubscription<Sale>>();

var app = builder.Build();

app.UseCors("ReactCorsPolicy");

app.UseDatabaseSubscription<DatabaseSubscription<Product>>("Products");
app.UseDatabaseSubscription<DatabaseSubscription<Sale>>("Sales");

app.MapHub<ECommerceHub>("/hubs/ecommerce");

app.Run();
