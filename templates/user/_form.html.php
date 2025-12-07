<?php
    /** @var $user ?\App\Model\User */
?>

<div class="form-group">
    <label for="name">Name</label>
    <input type="text" id="name" name="user[name]" value="<?= $user ? $user->getName() : '' ?>">
</div>

<div class="form-group">
    <label for="surname">Surname</label>
    <input type="text" id="surname" name="user[surname]" value="<?= $user ? $user->getSurname() : '' ?>">
</div>

<div class="form-group">
    <label for="email">Email</label>
    <input type="email" id="email" name="user[email]" value="<?= $user ? $user->getEmail() : '' ?>">
</div>

<div class="form-group">
    <label></label>
    <input type="submit" value="Submit">
</div>
