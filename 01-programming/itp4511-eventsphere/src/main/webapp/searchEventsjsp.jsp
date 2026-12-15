<%-- 
    Document   : searchEventsjsp
    Created on : 2026年5月6日, 下午8:45:19
    Author     : Ivan
--%>

<%@page contentType="text/html" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <title>Search Event</title>
    </head>
    <body>
        <h1>Fine Your Event</h1>
        Select Venue:<br/>
        <form action="searchEventServlet" method="get">
            <input type="hidden" name="action" value="search"/>
            <Select name="venue">
                <option value="Convention Center">Convention Center</option>
                <option value="Harbour Park">Harbour Park</option>
                <option value="City Gallery">City Gallery</option>
            </Select><br/><br/>
            <input type="submit" value="FIND EVENTS"/>
        </form>

    </body>
</html>
