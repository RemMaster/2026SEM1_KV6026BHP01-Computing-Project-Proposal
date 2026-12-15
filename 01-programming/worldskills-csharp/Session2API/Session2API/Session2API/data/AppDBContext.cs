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


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // 設定 Customers 實體
            modelBuilder.Entity<Users>(entity =>
            {
                entity.HasKey(e => e.ID);    // 設定主鍵
                entity.ToTable("Users");  // 指定資料表名稱
            });

        }
    }

}
