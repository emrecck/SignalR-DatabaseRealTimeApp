namespace ECommerceRealtime.Api.Repository;

public partial class Product
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string Category { get; set; } = null!;

    public decimal Price { get; set; }

    public int StockQuantity { get; set; }

    public int MinStockLevel { get; set; }

    public int SoldQuantity { get; set; }

    public DateTime UpdatedAt { get; set; }

    public virtual ICollection<Sale> Sales { get; set; } = new List<Sale>();
}
