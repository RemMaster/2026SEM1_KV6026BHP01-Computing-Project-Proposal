namespace Session2WindowsFormsApp
{
    partial class Form3
    {
        /// <summary>
        /// Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        /// Required method for Designer support - do not modify
        /// the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            this.tabControl1 = new System.Windows.Forms.TabControl();
            this.tabPageTraveler = new System.Windows.Forms.TabPage();
            this.dataGridViewTraveler = new System.Windows.Forms.DataGridView();
            this.label1 = new System.Windows.Forms.Label();
            this.txtSearch = new System.Windows.Forms.TextBox();
            this.tabPageOwner = new System.Windows.Forms.TabPage();
            this.dataGridViewOwner = new System.Windows.Forms.DataGridView();
            this.btnEditDetails = new System.Windows.Forms.Button();
            this.btnAddListing = new System.Windows.Forms.Button();
            this.panel1 = new System.Windows.Forms.Panel();
            this.btnExit = new System.Windows.Forms.Button();
            this.btnLogout = new System.Windows.Forms.Button();
            this.label2 = new System.Windows.Forms.Label();
            this.statusStrip1 = new System.Windows.Forms.StatusStrip();
            this.tabControl1.SuspendLayout();
            this.tabPageTraveler.SuspendLayout();
            ((System.ComponentModel.ISupportInitialize)(this.dataGridViewTraveler)).BeginInit();
            this.tabPageOwner.SuspendLayout();
            ((System.ComponentModel.ISupportInitialize)(this.dataGridViewOwner)).BeginInit();
            this.panel1.SuspendLayout();
            this.SuspendLayout();
            // 
            // tabControl1
            // 
            this.tabControl1.Controls.Add(this.tabPageTraveler);
            this.tabControl1.Controls.Add(this.tabPageOwner);
            this.tabControl1.Dock = System.Windows.Forms.DockStyle.Fill;
            this.tabControl1.Location = new System.Drawing.Point(0, 67);
            this.tabControl1.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.tabControl1.Name = "tabControl1";
            this.tabControl1.SelectedIndex = 0;
            this.tabControl1.Size = new System.Drawing.Size(789, 360);
            this.tabControl1.TabIndex = 0;
            // 
            // tabPageTraveler
            // 
            this.tabPageTraveler.Controls.Add(this.dataGridViewTraveler);
            this.tabPageTraveler.Controls.Add(this.label1);
            this.tabPageTraveler.Controls.Add(this.txtSearch);
            this.tabPageTraveler.Location = new System.Drawing.Point(4, 22);
            this.tabPageTraveler.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.tabPageTraveler.Name = "tabPageTraveler";
            this.tabPageTraveler.Padding = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.tabPageTraveler.Size = new System.Drawing.Size(781, 334);
            this.tabPageTraveler.TabIndex = 0;
            this.tabPageTraveler.Text = "I\'m Traveler";
            this.tabPageTraveler.UseVisualStyleBackColor = true;
            // 
            // dataGridViewTraveler
            // 
            this.dataGridViewTraveler.AllowUserToAddRows = false;
            this.dataGridViewTraveler.AllowUserToDeleteRows = false;
            this.dataGridViewTraveler.Anchor = ((System.Windows.Forms.AnchorStyles)((((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Bottom) 
            | System.Windows.Forms.AnchorStyles.Left) 
            | System.Windows.Forms.AnchorStyles.Right)));
            this.dataGridViewTraveler.ColumnHeadersHeightSizeMode = System.Windows.Forms.DataGridViewColumnHeadersHeightSizeMode.AutoSize;
            this.dataGridViewTraveler.Location = new System.Drawing.Point(5, 33);
            this.dataGridViewTraveler.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.dataGridViewTraveler.Name = "dataGridViewTraveler";
            this.dataGridViewTraveler.ReadOnly = true;
            this.dataGridViewTraveler.RowHeadersWidth = 62;
            this.dataGridViewTraveler.RowTemplate.Height = 30;
            this.dataGridViewTraveler.Size = new System.Drawing.Size(773, 300);
            this.dataGridViewTraveler.TabIndex = 2;
            // 
            // label1
            // 
            this.label1.AutoSize = true;
            this.label1.Location = new System.Drawing.Point(5, 10);
            this.label1.Margin = new System.Windows.Forms.Padding(2, 0, 2, 0);
            this.label1.Name = "label1";
            this.label1.Size = new System.Drawing.Size(161, 12);
            this.label1.TabIndex = 1;
            this.label1.Text = "Search destination or Listing Title";
            // 
            // txtSearch
            // 
            this.txtSearch.Anchor = ((System.Windows.Forms.AnchorStyles)(((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Left) 
            | System.Windows.Forms.AnchorStyles.Right)));
            this.txtSearch.Location = new System.Drawing.Point(171, 8);
            this.txtSearch.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.txtSearch.Name = "txtSearch";
            this.txtSearch.Size = new System.Drawing.Size(609, 22);
            this.txtSearch.TabIndex = 0;
            this.txtSearch.TextChanged += new System.EventHandler(this.txtSearch_TextChanged);
            // 
            // tabPageOwner
            // 
            this.tabPageOwner.Controls.Add(this.dataGridViewOwner);
            this.tabPageOwner.Controls.Add(this.btnEditDetails);
            this.tabPageOwner.Controls.Add(this.btnAddListing);
            this.tabPageOwner.Location = new System.Drawing.Point(4, 22);
            this.tabPageOwner.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.tabPageOwner.Name = "tabPageOwner";
            this.tabPageOwner.Padding = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.tabPageOwner.Size = new System.Drawing.Size(781, 334);
            this.tabPageOwner.TabIndex = 1;
            this.tabPageOwner.Text = "I\'m Owner / Manager";
            this.tabPageOwner.UseVisualStyleBackColor = true;
            // 
            // dataGridViewOwner
            // 
            this.dataGridViewOwner.AllowUserToAddRows = false;
            this.dataGridViewOwner.AllowUserToDeleteRows = false;
            this.dataGridViewOwner.Anchor = ((System.Windows.Forms.AnchorStyles)((((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Bottom) 
            | System.Windows.Forms.AnchorStyles.Left) 
            | System.Windows.Forms.AnchorStyles.Right)));
            this.dataGridViewOwner.ColumnHeadersHeightSizeMode = System.Windows.Forms.DataGridViewColumnHeadersHeightSizeMode.AutoSize;
            this.dataGridViewOwner.Location = new System.Drawing.Point(5, 33);
            this.dataGridViewOwner.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.dataGridViewOwner.Name = "dataGridViewOwner";
            this.dataGridViewOwner.ReadOnly = true;
            this.dataGridViewOwner.RowHeadersWidth = 62;
            this.dataGridViewOwner.RowTemplate.Height = 30;
            this.dataGridViewOwner.Size = new System.Drawing.Size(773, 300);
            this.dataGridViewOwner.TabIndex = 2;
            // 
            // btnEditDetails
            // 
            this.btnEditDetails.Location = new System.Drawing.Point(99, 5);
            this.btnEditDetails.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.btnEditDetails.Name = "btnEditDetails";
            this.btnEditDetails.Size = new System.Drawing.Size(89, 24);
            this.btnEditDetails.TabIndex = 1;
            this.btnEditDetails.Text = "Edit Details";
            this.btnEditDetails.UseVisualStyleBackColor = true;
            // 
            // btnAddListing
            // 
            this.btnAddListing.Location = new System.Drawing.Point(5, 5);
            this.btnAddListing.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.btnAddListing.Name = "btnAddListing";
            this.btnAddListing.Size = new System.Drawing.Size(89, 24);
            this.btnAddListing.TabIndex = 0;
            this.btnAddListing.Text = "Add Listing";
            this.btnAddListing.UseVisualStyleBackColor = true;
            // 
            // panel1
            // 
            this.panel1.Controls.Add(this.btnExit);
            this.panel1.Controls.Add(this.btnLogout);
            this.panel1.Controls.Add(this.label2);
            this.panel1.Dock = System.Windows.Forms.DockStyle.Top;
            this.panel1.Location = new System.Drawing.Point(0, 0);
            this.panel1.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.panel1.Name = "panel1";
            this.panel1.Size = new System.Drawing.Size(789, 67);
            this.panel1.TabIndex = 1;
            // 
            // btnExit
            // 
            this.btnExit.Anchor = ((System.Windows.Forms.AnchorStyles)((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Right)));
            this.btnExit.Location = new System.Drawing.Point(704, 8);
            this.btnExit.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.btnExit.Name = "btnExit";
            this.btnExit.Size = new System.Drawing.Size(77, 24);
            this.btnExit.TabIndex = 2;
            this.btnExit.Text = "Exit";
            this.btnExit.UseVisualStyleBackColor = true;
            this.btnExit.Click += new System.EventHandler(this.btnExit_Click);
            // 
            // btnLogout
            // 
            this.btnLogout.Anchor = ((System.Windows.Forms.AnchorStyles)((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Right)));
            this.btnLogout.Location = new System.Drawing.Point(623, 8);
            this.btnLogout.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.btnLogout.Name = "btnLogout";
            this.btnLogout.Size = new System.Drawing.Size(77, 24);
            this.btnLogout.TabIndex = 1;
            this.btnLogout.Text = "Log out";
            this.btnLogout.UseVisualStyleBackColor = true;
            this.btnLogout.Click += new System.EventHandler(this.btnLogout_Click);
            // 
            // label2
            // 
            this.label2.AutoSize = true;
            this.label2.Font = new System.Drawing.Font("Microsoft Sans Serif", 20F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.label2.Location = new System.Drawing.Point(8, 8);
            this.label2.Margin = new System.Windows.Forms.Padding(2, 0, 2, 0);
            this.label2.Name = "label2";
            this.label2.Size = new System.Drawing.Size(155, 31);
            this.label2.TabIndex = 0;
            this.label2.Text = "Seoul Stay";
            // 
            // statusStrip1
            // 
            this.statusStrip1.ImageScalingSize = new System.Drawing.Size(24, 24);
            this.statusStrip1.Location = new System.Drawing.Point(0, 427);
            this.statusStrip1.Name = "statusStrip1";
            this.statusStrip1.Padding = new System.Windows.Forms.Padding(1, 0, 9, 0);
            this.statusStrip1.Size = new System.Drawing.Size(789, 22);
            this.statusStrip1.TabIndex = 2;
            this.statusStrip1.Text = "statusStrip1";
            // 
            // Form3
            // 
            this.AutoScaleDimensions = new System.Drawing.SizeF(6F, 12F);
            this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
            this.ClientSize = new System.Drawing.Size(789, 449);
            this.Controls.Add(this.tabControl1);
            this.Controls.Add(this.panel1);
            this.Controls.Add(this.statusStrip1);
            this.Margin = new System.Windows.Forms.Padding(2, 2, 2, 2);
            this.Name = "Form3";
            this.StartPosition = System.Windows.Forms.FormStartPosition.CenterScreen;
            this.Text = "Seoul Stay - Management";
            this.tabControl1.ResumeLayout(false);
            this.tabPageTraveler.ResumeLayout(false);
            this.tabPageTraveler.PerformLayout();
            ((System.ComponentModel.ISupportInitialize)(this.dataGridViewTraveler)).EndInit();
            this.tabPageOwner.ResumeLayout(false);
            ((System.ComponentModel.ISupportInitialize)(this.dataGridViewOwner)).EndInit();
            this.panel1.ResumeLayout(false);
            this.panel1.PerformLayout();
            this.ResumeLayout(false);
            this.PerformLayout();

        }

        #endregion

        private System.Windows.Forms.TabControl tabControl1;
        private System.Windows.Forms.TabPage tabPageTraveler;
        private System.Windows.Forms.TabPage tabPageOwner;
        private System.Windows.Forms.Panel panel1;
        private System.Windows.Forms.Label label2;
        private System.Windows.Forms.Button btnExit;
        private System.Windows.Forms.Button btnLogout;
        private System.Windows.Forms.DataGridView dataGridViewTraveler;
        private System.Windows.Forms.Label label1;
        private System.Windows.Forms.TextBox txtSearch;
        private System.Windows.Forms.DataGridView dataGridViewOwner;
        private System.Windows.Forms.Button btnEditDetails;
        private System.Windows.Forms.Button btnAddListing;
        private System.Windows.Forms.StatusStrip statusStrip1;
    }
}