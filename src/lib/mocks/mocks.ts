export const mockMyGroups = [
  {
    id: "1",
    name: "Group 1"
  },
  {
    id: "2",
    name: "Group 2"
  },
  {
    id: "3",
    name: "Group 3"
  },
  {
    id: "4",
    name: "Group 4"
  }
];

export const mockGroupData = {
  id: 1,
  name: "Group name",
  expenses: {
    "2025-08-09": [
      {
        id: "1",
        name: "Expense 1",
        amount: 2,
        date: new Date("2025-08-09")
      },
      {
        id: "2",
        name: "Expense 2",
        amount: 202.2,
        date: new Date("2025-08-09")
      }
    ],
    "2025-07-28": [
      {
        id: "3",
        name: "Expense 3",
        amount: 2202.2,
        date: new Date("2025-08-09")
      },
      {
        id: "4",
        name: "Expense 4",
        amount: -40,
        date: new Date("2025-08-09")
      }
    ]
  }
};

export const mockBalances = [
  {
    id: 1,
    user: "toto",
    balance: -500
  },
  {
    id: 2,
    user: "Tata",
    balance: 200
  },
  {
    id: 3,
    user: "Bob",
    balance: 300
  }
];

export const mockReimbursments = [
  {
    id: 1,
    user: "toto",
    balance: -500
  },
  {
    id: 2,
    user: "Tata",
    balance: 200
  },
  {
    id: 3,
    user: "Bob",
    balance: 300
  }
];
