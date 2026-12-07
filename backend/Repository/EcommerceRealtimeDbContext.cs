using Microsoft.EntityFrameworkCore;

namespace ECommerceRealtime.Api.Repository;

public partial class EcommerceRealtimeDbContext : DbContext
{
    public EcommerceRealtimeDbContext()
    {
    }

    public EcommerceRealtimeDbContext(DbContextOptions<EcommerceRealtimeDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Product> Products { get; set; }

    public virtual DbSet<Sale> Sales { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Products__3214EC07928A1246");

            entity.Property(e => e.Category).HasMaxLength(80);
            entity.Property(e => e.MinStockLevel).HasDefaultValue(15);
            entity.Property(e => e.Name).HasMaxLength(150);
            entity.Property(e => e.Price).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(getutcdate())");
        });

        modelBuilder.Entity<Sale>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Sales__3214EC073870916C");

            entity.Property(e => e.SoldAt).HasDefaultValueSql("(getutcdate())");
            entity.Property(e => e.TotalAmount).HasColumnType("decimal(18, 2)");

            entity.HasOne(d => d.Product).WithMany(p => p.Sales)
                .HasForeignKey(d => d.ProductId)
                .HasConstraintName("FK__Sales__ProductId__5070F446");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
