using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Session2WindowsFormsApp.Model;

namespace Session2WindowsFormsApp
{
    public partial class Form3 : Form
    {
        private readonly HttpClient _httpClient;
        private List<Areas> _areas; // 快取 Areas
        private List<ItemTypes> _itemTypes; // 快取 ItemTypes
        private List<Items> _allItems; // 快取所有項目

        public Form3()
        {
            InitializeComponent();
            _httpClient = new HttpClient
            {
                BaseAddress = new Uri("http://localhost:5047/") // API Base URL
            };
            LoadListings(); // 載入資料
            // 確保事件綁定
            txtSearch.TextChanged += txtSearch_TextChanged;
        }

        private async void LoadListings()
        {
            try
            {
                // 步驟 1: 同時呼叫三個 API
                var itemsTask = _httpClient.GetAsync("api/Item");
                var areasTask = _httpClient.GetAsync("api/Area");
                var itemTypesTask = _httpClient.GetAsync("api/ItemType");

                await Task.WhenAll(itemsTask, areasTask, itemTypesTask);

                // 步驟 2: 反序列化 JSON
                var itemsJson = await itemsTask.Result.Content.ReadAsStringAsync();
                var areasJson = await areasTask.Result.Content.ReadAsStringAsync();
                var itemTypesJson = await itemTypesTask.Result.Content.ReadAsStringAsync();

                var items = JsonConvert.DeserializeObject<List<Items>>(itemsJson);
                _areas = JsonConvert.DeserializeObject<List<Areas>>(areasJson);
                _itemTypes = JsonConvert.DeserializeObject<List<ItemTypes>>(itemTypesJson);
                _allItems = items ?? new List<Items>(); // 確保不為 null

                Console.WriteLine($"載入項目數: {_allItems.Count}"); // 調試輸出

                // 步驟 3: 合併資料並綁定
                UpdateDataGridView(_allItems);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"載入資料失敗：{ex.Message}", "錯誤", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void UpdateDataGridView(List<Items> items)
        {
            var listingView = items.Select(item => new ListingView
            {
                Title = item.Title ?? "Unknown",
                Capacity = item.Capacity ?? 0,
                Area = _areas.FirstOrDefault(a => a.ID == item.AreaID)?.Name ?? "Unknown",
                Type = _itemTypes.FirstOrDefault(t => t.ID == item.ItemTypeID)?.Name ?? "Unknown"
            }).ToList();

            dataGridViewTraveler.DataSource = listingView;
            dataGridViewTraveler.Columns["Title"].HeaderText = "Title";
            dataGridViewTraveler.Columns["Capacity"].HeaderText = "Capacity";
            dataGridViewTraveler.Columns["Area"].HeaderText = "Area";
            dataGridViewTraveler.Columns["Type"].HeaderText = "Type";
            dataGridViewTraveler.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        }

        // 搜尋功能 (支援 title, capacity, area, type)
        private void txtSearch_TextChanged(object sender, EventArgs e)
        {
            var searchText = txtSearch.Text.Trim().ToLower();
            if (string.IsNullOrEmpty(searchText) || _allItems == null)
            {
                UpdateDataGridView(_allItems);
                return;
            }

            try
            {
                // 解析搜尋條件
                string titleFilter = null;
                int? capacityFilter = null;
                string areaFilter = null;
                string typeFilter = null;

                var parts = searchText.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
                foreach (var part in parts)
                {
                    if (part.StartsWith("capacity:") && int.TryParse(part.Replace("capacity:", ""), out int cap))
                        capacityFilter = cap;
                    else if (part.StartsWith("area:"))
                        areaFilter = part.Replace("area:", "").Trim();
                    else if (part.StartsWith("type:"))
                        typeFilter = part.Replace("type:", "").Trim();
                    else if (titleFilter == null)
                        titleFilter = part;
                }


                // 過濾資料
                var filteredData = _allItems.Where(item =>
                    (string.IsNullOrEmpty(titleFilter) || (item.Title?.ToLower().Contains(titleFilter) ?? false)) &&
                    (!capacityFilter.HasValue || (item.Capacity ?? 0) >= capacityFilter.Value) &&
                    (string.IsNullOrEmpty(areaFilter) || (_areas.FirstOrDefault(a => a.ID == item.AreaID)?.Name?.ToLower().Contains(areaFilter) ?? false)) &&
                    (string.IsNullOrEmpty(typeFilter) || (_itemTypes.FirstOrDefault(t => t.ID == item.ItemTypeID)?.Name?.ToLower().Contains(typeFilter) ?? false))
                ).ToList();

                // 更新 DataGridView
                UpdateDataGridView(filteredData);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"搜尋失敗：{ex.Message}", "錯誤", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        public class ListingView
        {
            public string Title { get; set; }
            public int Capacity { get; set; }
            public string Area { get; set; }
            public string Type { get; set; }
        }

        private void btnLogout_Click(object sender, EventArgs e)
        {
            Form1 form1 = new Form1();
            form1.Show();
            this.Close();
        }

        private void btnExit_Click(object sender, EventArgs e)
        {
            this.Close();
        }
    }
}