using ECommerceRealtime.Api.Hubs;
using Microsoft.AspNetCore.SignalR;
using ECommerceRealtime.Api.Repository;
using TableDependency.SqlClient;
using TableDependency.SqlClient.Base.Enums;

namespace Backend.Subscription;

public interface IDatabaseSubscription
{
    void Configure(string tableName);
}
public class DatabaseSubscription<T>(
    IConfiguration configuration,
    IHubContext<ECommerceHub> hubContext,
    ILogger<DatabaseSubscription<T>> logger)
            : IDatabaseSubscription, IDisposable where T : class, new()
{
    private SqlTableDependency<T>? _tableDependency;
    public string? Error { get; private set; }

    public void Configure(string tableName)
    {
        _tableDependency = new SqlTableDependency<T>(configuration.GetConnectionString("DefaultConnection"), tableName);

        _tableDependency.OnChanged += async (sender, e) =>
        {
            if (e.ChangeType == ChangeType.None) return;

            try
            {
                object entity = e.Entity switch
                {
                    Product p => new { p.Id, p.Name, p.Category, p.Price, p.StockQuantity, p.MinStockLevel, p.SoldQuantity, p.UpdatedAt },
                    Sale s => new { s.Id, s.ProductId, s.Quantity, s.TotalAmount, s.SoldAt },
                    _ => throw new InvalidOperationException($"Desteklenmeyen tablo modeli: {typeof(T).Name}")
                };
                await hubContext.Clients.All.SendAsync("ReceiveDatabaseChange", new
                {
                    Id = Guid.NewGuid().ToString("N"),
                    TableName = tableName,
                    ChangeType = e.ChangeType.ToString().ToUpperInvariant(),
                    Entity = entity,
                    Timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "{TableName} değişikliği SignalR üzerinden gönderilemedi.", tableName);
            }
        };
        _tableDependency.OnError += async (sender, e) =>
        {
            Error = $"{tableName} tablosunun canlı dinlemesi durdu. Sunucu günlüklerini kontrol edin ve backend'i yeniden başlatın.";
            logger.LogError(e.Error, "{TableName} değişiklik aboneliğinde hata oluştu.", tableName);
            try
            {
                await hubContext.Clients.All.SendAsync("ReceiveSubscriptionError", Error);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "{TableName} abonelik hatası SignalR üzerinden gönderilemedi.", tableName);
            }
        };

        _tableDependency.Start();
    }

    public void Dispose()
    {
        _tableDependency?.Stop();
        _tableDependency?.Dispose();
    }
}