const bcrypt = require('bcryptjs');

const hash = "$2a$10$oYVp36YqK9A8e9hH.M1Ztuc20o9luB2.V8T47v8W8Y57lG7dFwH/O";

const checkPassword = (pwd) => {
    console.log(pwd, bcrypt.compareSync(pwd, hash));
};

checkPassword("admin2030");
checkPassword("admin123");
checkPassword("admin");
checkPassword("password");

console.log("New hash for admin2030:", bcrypt.hashSync("admin2030", 10));
console.log("New hash for admin123:", bcrypt.hashSync("admin123", 10));
