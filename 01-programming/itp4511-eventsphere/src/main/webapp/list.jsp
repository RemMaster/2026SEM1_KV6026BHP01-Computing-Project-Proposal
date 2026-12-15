<%-- 
    Document   : list
    Created on : 2026年5月7日, 上午12:10:08
    Author     : Ivan
--%>

<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@page import="com.bean.EventBean"%>
<%@page import="java.util.ArrayList"%>
<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <title>List Event</title>
    </head>
    <body>
        <h1>EventSphere - Book Your Experience</h1>
        <%ArrayList<EventBean> events = (ArrayList<EventBean>) request.getAttribute("events");
            if (events.size() >= 1) {
                int totalSeats = 0;
                out.println("Venue: " + events.get(0).getVenue()+"</br>");
                out.println("<table border='1'>");
                out.println("<tr>");
                out.println("<th>Event Name</th>"
                        + "<th>Date</th>"
                        + "<th>Ticket Price</th><th>Seats Availabe</th>");
                out.println("</tr>");
                for (int i = 0; i < events.size(); i++) {
                    EventBean e = events.get(i);
                    out.println("<tr>");
                    out.println("<td>" + e.getEventName() + "</td>");
                    out.println("<td>" + e.getEventDate() + "</td>");
                    out.println("<td>" + e.getTicketPrice() + "</td>");
                    out.println("<td>" + e.getSeatsAvailable() + "</td>");
                    out.println("</tr>");
                    totalSeats += e.getSeatsAvailable();
                }
                out.println("</table></br>");
                out.println("Total seats: " + totalSeats);
                out.println("</br></br></br>");
                out.println("<a href='searchEventsjsp.jsp'>Back to Search</a>");
            } else {
                out.println("<h2>No Record!</h2>");
            }


        %>

    </body>
</html>
