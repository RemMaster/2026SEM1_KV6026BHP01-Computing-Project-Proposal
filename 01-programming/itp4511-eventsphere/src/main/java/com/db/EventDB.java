/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.db;

import com.bean.EventBean;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;

/**
 *
 * @author Ivan
 */
public class EventDB {

    private String url = "";
    private String username = "";
    private String password = "";

    public EventDB(String url, String username, String password) {
        this.url = url;
        this.username = username;
        this.password = password;
    }

    public Connection getConnection() throws SQLException, IOException {
        try {
            Class.forName("com.mysql.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
        }
        return DriverManager.getConnection(url, username, password);
    }

    public ArrayList<EventBean> getEvents(String venue) {
        Connection cnnct = null;
        PreparedStatement pStmnt = null;
        ArrayList<EventBean> ebList = new ArrayList();
        int Index = 0;
        try {
            cnnct = getConnection();
            String sql = "SELECT * FROM eventTable WHERE venue=?";
            pStmnt = cnnct.prepareStatement(sql);
            pStmnt.setString(1, venue);
            ResultSet rs = null;
            rs = pStmnt.executeQuery();
            while (rs.next()) {
                EventBean eb = new EventBean();
                eb.setEventID(rs.getInt("eventID"));
                eb.setEventName(rs.getString("eventName"));
                eb.setEventDate(rs.getString("eventDate"));
                eb.setVenue(rs.getString("venue"));
                eb.setTicketPrice(rs.getInt("ticketPrice"));
                eb.setSeatsAvailable(rs.getInt("seatsAvailable"));
                ebList.add(eb);
            }
            pStmnt.close();
            cnnct.close();
        } catch (SQLException e) {
            e.printStackTrace();
        } catch (IOException e) {
            e.printStackTrace();
        }
        
        return ebList;
    }
}
