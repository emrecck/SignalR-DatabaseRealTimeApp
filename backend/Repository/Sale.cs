namespace ECommerceRealtime.Api.Repository;

public partial class Sale
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; }

    public decimal TotalAmount { get; set; }

    public DateTime SoldAt { get; set; }

    public virtual Product Product { get; set; } = null!;
}
