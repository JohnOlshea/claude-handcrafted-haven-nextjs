create table artisans (id serial primary key, name text not null, craft text not null, story text not null);
create table products (
  id serial primary key,
  artisan_id int not null references artisans on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  price_cents int not null check (price_cents > 0),
  stock int not null default 1 check (stock >= 0),
  image_url text,
  created_at timestamptz not null default now()
);
create table reviews (
  id serial primary key,
  product_id int not null references products on delete cascade,
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);

-- Sample data for development only
insert into artisans (name, craft, story) values
 ('Sample Potter','Pottery','Sample story: how this artisan learned pottery.'),
 ('Sample Maker','Mixed crafts','Sample story: materials and methods.');
insert into products (artisan_id,title,description,category,price_cents) values
 (1,'Clay mug','Hand-thrown stoneware with a food-safe glaze.','pottery',1800),
 (1,'Glazed bowl','Wide stoneware bowl.','pottery',4000),
 (2,'Woven basket','Hand-woven storage basket.','weaving',3200),
 (2,'Walnut serving board','Oiled walnut board.','woodwork',5500),
 (2,'Beaded necklace','Strung by hand.','jewellery',2400);
