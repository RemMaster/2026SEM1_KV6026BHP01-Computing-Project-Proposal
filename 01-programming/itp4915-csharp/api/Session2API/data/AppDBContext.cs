using Microsoft.EntityFrameworkCore;
using Session2API.Models;
using System;

namespace Session2API.data
{
    public class AppDBContext : DbContext
    {
        public AppDBContext(DbContextOptions<AppDBContext> options) : base(options)
        {

        }

        public DbSet<Users> Users { get; set; }

        public DbSet<Areas> Areas { get; set; }

        public DbSet<Items> Items { get; set; }

        public DbSet<ItemTypes> ItemTypes { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // 設定 Customers 實體
            modelBuilder.Entity<Users>(entity =>
            {
                entity.HasKey(e => e.ID);    // 設定主鍵
                entity.ToTable("Users");  // 指定資料表名稱
            });

            modelBuilder.Entity<Areas>(entity =>
            {
                entity.HasKey(e => e.ID); 
                entity.ToTable("Areas"); 
            });

            modelBuilder.Entity<Items>(entity =>
            {
                entity.HasKey(e =>e.ID);
                entity.ToTable("Items");

                // 配置與 Areas 的關聯
                entity.HasOne(i => i.Area)
                      .WithMany() // 假設多對一關係，Areas 可能有多個 Items
                      .HasForeignKey(i => i.AreaID);

                // 配置與 ItemTypes 的關聯
                entity.HasOne(i => i.ItemType)
                      .WithMany()
                      .HasForeignKey(i => i.ItemTypeID);
            });

            modelBuilder.Entity<ItemTypes>(entity =>
            {
                entity.HasKey(e => e.ID);
                entity.ToTable("ItemTypes");
            });
        }
    }

}
