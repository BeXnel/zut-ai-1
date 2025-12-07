<?php
namespace App\Model;

use App\Service\Config;

class User
{
    private ?int $id = null;
    private ?string $name = null;
    private ?string $surname = null;
    private ?string $email = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): User
    {
        $this->id = $id;

        return $this;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(?string $name): User
    {
        $this->name = $name;

        return $this;
    }

    public function getSurname(): ?string
    {
        return $this->surname;
    }

    public function setSurname(?string $surname): User
    {
        $this->surname = $surname;

        return $this;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(?string $email): User
    {
        $this->email = $email;
        return $this;
    }

    public static function fromArray($array): User
    {
        $User = new self();
        $User->fill($array);

        return $User;
    }

    public function fill($array): User
    {
        if (isset($array['id']) && ! $this->getId()) {
            $this->setId($array['id']);
        }
        if (isset($array['name'])) {
            $this->setName($array['name']);
        }
        if (isset($array['surname'])) {
            $this->setSurname($array['surname']);
        }
        if (isset($array['email'])) {
            $this->setEmail($array['email']);
        }

        return $this;
    }

    public static function findAll(): array
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM User';
        $statement = $pdo->prepare($sql);
        $statement->execute();

        $Users = [];
        $UsersArray = $statement->fetchAll(\PDO::FETCH_ASSOC);
        foreach ($UsersArray as $UserArray) {
            $Users[] = self::fromArray($UserArray);
        }

        return $Users;
    }

    public static function find($id): ?User
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM User WHERE id = :id';
        $statement = $pdo->prepare($sql);
        $statement->execute(['id' => $id]);

        $UserArray = $statement->fetch(\PDO::FETCH_ASSOC);
        if (! $UserArray) {
            return null;
        }

        return User::fromArray($UserArray);
    }

    public function save(): void
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        if (! $this->getId()) {
            $sql = "INSERT INTO User (name, surname, email) VALUES (:name, :surname, :email)";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                'name' => $this->getName(),
                'surname' => $this->getSurname(),
                'email' => $this->getEmail(),
            ]);

            $this->setId($pdo->lastInsertId());
        } else {
            $sql = "UPDATE User SET name = :name, surname = :surname, email = :email WHERE id = :id";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                ':name' => $this->getName(),
                ':surname' => $this->getSurname(),
                ':email' => $this->getEmail(),
                ':id' => $this->getId(),
            ]);
        }
    }

    public function delete(): void
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = "DELETE FROM User WHERE id = :id";
        $statement = $pdo->prepare($sql);
        $statement->execute([
            ':id' => $this->getId(),
        ]);

        $this->setId(null);
        $this->setName(null);
        $this->setSurname(null);
        $this->setEmail(null);
    }
}
