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
using System.IO;
using Session2WindowsFormsApp.Model;

namespace Session2WindowsFormsApp
{
    public partial class Form1 : Form
    {
        private readonly HttpClient _httpClient;
        private const string RememberMeFile = "rememberme.json";

        public Form1()
        {
            InitializeComponent();
            _httpClient = new HttpClient
            {
                BaseAddress = new Uri("http://localhost:5047/") 
            };
            UserPassword.PasswordChar = '*';

            LoadRememberedUser();
        }

        private void LoadRememberedUser()
        {
            try
            {
                if (File.Exists(RememberMeFile))
                {
                    var json = File.ReadAllText(RememberMeFile);
                    var rememberedUser = JsonConvert.DeserializeObject<RememberedUser>(json);

                    if (rememberedUser != null && !string.IsNullOrEmpty(rememberedUser.Username))
                    {
                        UserName.Text = rememberedUser.Username;
                        UserPassword.Text = rememberedUser.Password;
                        KeepSignIn.Checked = true;

                        // 自动登录（可选）
                        // btnLogin.PerformClick();
                    }
                }
            }
            catch (Exception ex)
            {
                // 如果文件损坏，删除它
                if (File.Exists(RememberMeFile))
                {
                    File.Delete(RememberMeFile);
                }
                Console.WriteLine($"加载记住的用户信息失败: {ex.Message}");
            }
        }

        // 保存用户信息到本地文件
        private void SaveUserInfo(string username, string password)
        {
            try
            {
                var rememberedUser = new RememberedUser
                {
                    Username = username,
                    Password = password,
                    RememberDate = DateTime.Now
                };

                var json = JsonConvert.SerializeObject(rememberedUser, Formatting.Indented);
                File.WriteAllText(RememberMeFile, json);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"保存用户信息失败: {ex.Message}");
            }
        }

        // 删除保存的用户信息
        private void ClearSavedUserInfo()
        {
            try
            {
                if (File.Exists(RememberMeFile))
                {
                    File.Delete(RememberMeFile);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"删除保存的用户信息失败: {ex.Message}");
            }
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

                    // 根据"Keep me signed in"选项保存或清除用户信息
                    if (KeepSignIn.Checked)
                    {
                        SaveUserInfo(username, password);
                    }
                    else
                    {
                        ClearSavedUserInfo();
                    }

                    MessageBox.Show("登入成功", "成功", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    Form3 form3 = new Form3();
                    form3.Show();
                    this.Hide();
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

        private void btnShow_CheckedChanged(object sender, EventArgs e)
        {
            if (!btnShow.Checked)
            {
 
                UserPassword.PasswordChar = '*';//隱藏密碼（顯示為 *）
            }
            else
            {
                UserPassword.PasswordChar = '\0';   //顯示密碼
            }
        }

        private void btnExit_Click(object sender, EventArgs e)
        {
            this.Close();
        }

        private void C_LinkClicked(object sender, LinkLabelLinkClickedEventArgs e)
        {
            Form2 form2 = new Form2();
            form2.Show();
            this.Hide();
        }

        // 记住的用户信息类
        private class RememberedUser
        {
            public string Username { get; set; }
            public string Password { get; set; }
            public DateTime RememberDate { get; set; }
        }
    }

}
