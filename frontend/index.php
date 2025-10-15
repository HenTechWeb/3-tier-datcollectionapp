<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>3-Tier App</title>
    <!-- Link to external CSS -->
    <link rel="stylesheet" href="css/style.css">
</head>
<body>

<h2>User Form</h2>
<form id="userForm">
    <input type="text" name="name" placeholder="Name" required><br>
    <input type="number" name="age" placeholder="Age" required><br>
    <select name="sex" required>
        <option value="">Select Sex</option>
        <option value="M">M</option>
        <option value="F">F</option>
        <option value="Other">Other</option>
    </select><br>
    <input type="text" name="address" placeholder="Address" required><br>
    <textarea name="comment" placeholder="Your comment..." rows="3" required></textarea><br>
    <button type="submit">Submit</button>
</form>

<h2>Messages</h2>
<div id="messages"></div>

<!-- External JS -->
<script src="js/app.js"></script>

</body>
</html>
