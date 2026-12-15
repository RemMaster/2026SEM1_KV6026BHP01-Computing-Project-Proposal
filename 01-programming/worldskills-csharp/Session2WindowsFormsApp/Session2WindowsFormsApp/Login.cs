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

namespace Session2WindowsFormsApp
{
    public partial class Form1 : Form
    {
        private readonly HttpClient _httpClient;

        public Form1()
        {
            InitializeComponent();
            _httpClient = new HttpClient
            {
                BaseAddress = new Uri("http://localhost:5047/")
            };
        }

        private void Form1_Load(object sender, EventArgs e)
        {

        }

        private async void btnLogin_Click(object sender, EventArgs e)
        {
            string username = UserName.Text;
            string password = UserPassword.Text;

            if (string.IsNullOrEmpty(username) || string.IsNullOrEmpty(password))
            {
                MessageBox.Show("請輸入帳號和密碼", "錯誤", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }

            try
            {
                // 發送完整的 Users 物件
                var UserLogin = new Users
                {
                    Username = username,
                    Password = password,
                    ID = 0,
                    GUID = Guid.NewGuid(),
                    UserTypeID = 0,
                    FullName = string.Empty,
                    Gender = false,
                    BirthDate = DateTime.MinValue,
                    FamilyCount = 0
                };
                var json = JsonConvert.SerializeObject(UserLogin);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync("api/User/login", content);

                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    var user = JsonConvert.DeserializeObject<Users>(responseJson);
                    MessageBox.Show("登入成功", "成功", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    // 跳轉到 MainForm
                    // MainForm mainForm = new MainForm(user);
                    // mainForm.Show();
                    // this.Hide();
                }
                else
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    MessageBox.Show($"錯誤：{response.StatusCode} - {errorContent}", "登入失敗", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"發生錯誤：{ex.Message}", "錯誤", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
    public class Users
    {
        public long ID { get; set; }

        public Guid GUID { get; set; }

        public long UserTypeID { get; set; }

        public string Username { get; set; }

        public string Password { get; set; }

        public string FullName { get; set; }

        public Boolean Gender { get; set; }

        public DateTime BirthDate { get; set; }

        public int FamilyCount { get; set; }
    }

}
