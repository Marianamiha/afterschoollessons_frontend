// address of my server on render.com
const SERVER_URL = "https://m00980762-afterschool-activities.onrender.com";

const { createApp } = Vue;

createApp({
    data() {
        return {
            sitename: "After School Activities",
        lessons: [],
        cart: [],
        showLessons: true,
        sortAttribute: "topic",
        sortOrder: "ascending",
        name: "",
        phone: "",
        orderMessage: ""
     };
},

// get the lessons from the server when the app starts
created() {
    this.fetchLessons();
},

computed: {
    //sorts the lessons by the chosen attribute and order
    sortedLessons() {
        let attribute = this.sortAttribute;
        let order = this.sortOrder;
        let lessonsCopy = this.lessons.slice();

        lessonsCopy.sort(function (a, b) {
            if (a[attribute] > b[attribute]) {
                return order == "ascending" ? 1 : -1
            }
            if (a[attribute] < b[attribute]) {
                return order == "ascending" ? -1 : 1;
            }
            return 0;
        });
        return lessonsCopy;
    },

    //number of items in the cart
    cartCount() {
        return this.cart.length;
    },

    // name must be letters only (spaces allowed between names)
    validName() {
        return /^[A-Za-z][A-Za-z ]*$/.test(this.name);
    },

    // phone must be numbers only
    validPhone() {
        return /^[0-9]+$/.test(this.phone);
    }
},

methods: {
    // GET - fetch all the lessons
    async fetchLessons() {
        let response = await fetch(SERVER_URL + "/lessons");
        this.lessons = await response.json();
    },

    imageUrl(lessons) {
        return SERVER_URL + "/images/" + lessons.image;
    },

    canAddToCart(lesson) {
        return lesson.space > 0;
    },

    addToCart(lesson) {
        this.cart.push(lesson);
        lesson.space = lesson.space - 1;
    },

    removeFromCart(index) {
        let lesson = this.cart[index];
        lesson.space = lesson.space + 1;
        this.cart.splice(index, 1);

        // goes back to the lessons page if the cart is empty
        if (this.cart.length == 0) {
            this.showLessons = true;
        }
    },

    toggleCart() {
        this.showLessons = !this.showLessons;
    },

    async checkout() {
        // counts how many spaces of each lesson are in the cart
        let lessonsOrdered = [];
        for (let lesson of this.cart) {
            let found = lessonsOrdered.find(item => item.lessonID == lesson._id);
            if (found) {
                found.spaces = found.spaces + 1;
             } else {
                lessonsOrdered.push({ lessonID: lesson._id, topic: lesson.topic, spaces: 1 });
        }
    }

    let order = {
        name: this.name,
        phone: this.phone,
        lessonIDs: lessonsOrdered.map(item => item.lessonID),
        lessons: lessonsOrdered,
        numberOfSpaces: this.cart.length
    };

    // POST - save the new order
    await fetch(SERVER_URL + "/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order) 
    });

    // PUT - update the spaces left for each lesson in the order
    for (let item of lessonsOrdered) {
        let lesson = this.lessons.find(l => l._id == item.lessonID);
        await fetch(SERVER_URL + "/lessons/" + lesson._id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ space: lesson.space })
        });
    }

    this.orderMessage = "Order submitted. Thank you! " + this.name + ".";
    this.cart = [];
    this.name = "";
    this.phone = "";
    this.showLessons = true;
    }
}
}).mount("#app");