create table user
(
    id      integer not null
        constraint user_pk
            primary key autoincrement,
    name text not null,
    surname text not null,
    email text not null
);
