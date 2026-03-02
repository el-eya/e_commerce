import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "eya.azzouzi1920@gmail.com",
        pass: "vymp ltiq bvbv cxrd"
    }
});

export default transporter;
