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
    public partial class Form2: Form
    {
        public Form2()
        {
            InitializeComponent();
        }

        private async void btnRegister_Click(object sender, EventArgs e)
        {
            if (string.IsNullOrWhiteSpace(txtUsername.Text) || string.IsNullOrWhiteSpace(txtFullname.Text) ||
                    string.IsNullOrWhiteSpace(txtPassword.Text) || string.IsNullOrWhiteSpace(txtRetype.Text) ||
                    BirthDate.Value == null || (!rbMale.Checked && !rbFemale.Checked))
            {
                MessageBox.Show("Please fill in all fields");
                return;
            }

            if (txtPassword.Text != txtRetype.Text)
            {
                MessageBox.Show("Passwords do not match.");
                return;
            }

            if (!cbAgree.Checked)
            {
                MessageBox.Show("Please check our Terms and Conditions.");
                return;
            }

            // 創建用戶對象
            var user = new Users
            {
                Username = txtUsername.Text,
                FullName = txtFullname.Text,
                Password = txtPassword.Text,
                Gender = rbMale.Checked,
                BirthDate = BirthDate.Value,
                // GUID 和 UserTypeID 可由 API 設置或默認值
                GUID = Guid.NewGuid(),
                UserTypeID = 1,
                FamilyCount = (int)FamilyCount.Value,
            };

            // 發送至 API
            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri("http://localhost:5047/");
                var content = new StringContent(JsonConvert.SerializeObject(user), Encoding.UTF8, "application/json");
                var response = await client.PostAsync("/api/User/AddUsers", content);

                if (response.IsSuccessStatusCode)
                {
                    MessageBox.Show("Registration successful!");
                    Form3 form3 = new Form3();
                    form3.Show();
                    this.Close();
                }
                else
                {
                    MessageBox.Show("Registration failed. Please try again.");
                }
            }
        }

        private void retrunLogin_Click(object sender, EventArgs e)
        {
            Form1 form1 = new Form1();
            form1.Show();
            this.Close();
        }

        private void linkLabel1_LinkClicked(object sender, LinkLabelLinkClickedEventArgs e)
        {
            MessageBox.Show("This is our Terms and Conditions");
        }
    }
}

