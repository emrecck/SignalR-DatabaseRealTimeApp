using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using ECommerceRealtime.Api.Models;
using ECommerceRealtime.Api.Repository;
using Backend.Subscription;
using DashboardProduct = ECommerceRealtime.Api.Models.Product;
using DatabaseProduct = ECommerceRealtime.Api.Repository.Product;

namespace ECommerceRealtime.Api.Hubs;

public class ECommerceHub(
    EcommerceRealtimeDbContext db,
    DatabaseSubscription<DatabaseProduct> productSubscription,
    DatabaseSubscription<Sale> saleSubscription,
    ILogger<ECommerceHub> logger) : Hub
{
    public async Task<DashboardSnapshot> RequestSnapshot()
    {
        try
        {
            var cancellationToken = Context.ConnectionAborted;
            var products = await db.Products.AsNoTracking()
                .OrderBy(p => p.Id)
                .Select(p => new DashboardProduct
                {
                    Id = p.Id,
                    Name = p.Name,
                    Category = p.Category,
                    Price = p.Price,
                    StockQuantity = p.StockQuantity,
                    MinStockLevel = p.MinStockLevel,
                    SoldQuantity = p.SoldQuantity,
                    UpdatedAt = p.UpdatedAt
                }).ToListAsync(cancellationToken);
            foreach (var product in products)
                product.UpdatedAt = DateTime.SpecifyKind(product.UpdatedAt, DateTimeKind.Utc);
            var recentSales = await db.Sales.AsNoTracking()
                .OrderByDescending(s => s.SoldAt).ThenByDescending(s => s.Id)
                .Take(50)
                .Select(s => new SaleRecord
                {
                    Id = s.Id,
                    ProductId = s.ProductId,
                    ProductName = s.Product.Name,
                    Category = s.Product.Category,
                    Quantity = s.Quantity,
                    TotalAmount = s.TotalAmount,
                    SoldAt = s.SoldAt
                }).ToListAsync(cancellationToken);
            foreach (var sale in recentSales)
                sale.SoldAt = DateTime.SpecifyKind(sale.SoldAt, DateTimeKind.Utc);
            var totalRevenue = await db.Sales.SumAsync(s => (decimal?)s.TotalAmount, cancellationToken) ?? 0;
            var totalSold = await db.Sales.SumAsync(s => (int?)s.Quantity, cancellationToken) ?? 0;

            return new DashboardSnapshot
            {
                Products = products,
                RecentSales = recentSales,
                TotalRevenue = totalRevenue,
                TotalSold = totalSold,
                TotalStock = products.Sum(p => p.StockQuantity),
                LowStockCount = products.Count(p => p.StockQuantity <= p.MinStockLevel),
                DatabaseConnected = true,
                SubscriptionError = productSubscription.Error ?? saleSubscription.Error
            };
        }
        catch (Exception ex) when (!Context.ConnectionAborted.IsCancellationRequested)
        {
            logger.LogError(ex, "Dashboard verileri veritabanından alınamadı.");
            throw new HubException("Veritabanı verileri alınamadı. Sunucu günlüklerini kontrol edin.");
        }
    }
}
