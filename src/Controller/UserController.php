<?php
namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\User;
use App\Service\Router;
use App\Service\Templating;

class UserController
{
    public function indexAction(Templating $templating, Router $router): ?string
    {
        return $templating->render('user/index.html.php', [
            'users' => User::findAll(),
            'router' => $router,
        ]);
    }

    public function createAction(?array $requestUser, Templating $templating, Router $router): ?string
    {
        if ($requestUser) {
            $user = User::fromArray($requestUser);
            $user->save();

            $path = $router->generatePath('user-index');
            $router->redirect($path);
            return null;
        } else {
            $user = new User();
        }

        return $templating->render('user/create.html.php', [
            'user' => $user,
            'router' => $router,
        ]);
    }

    public function editAction(int $userId, ?array $requestUser, Templating $templating, Router $router): ?string
    {
        $user = User::find($userId);
        if (!$user) {
            throw new NotFoundException("Missing user with id $userId");
        }

        if ($requestUser) {
            $user->fill($requestUser);
            $user->save();

            $path = $router->generatePath('user-index');
            $router->redirect($path);
            return null;
        }

        return $templating->render('user/edit.html.php', [
            'user' => $user,
            'router' => $router,
        ]);
    }

    public function showAction(int $userId, Templating $templating, Router $router): ?string
    {
        $user = User::find($userId);
        if (!$user) {
            throw new NotFoundException("Missing user with id $userId");
        }

        return $templating->render('user/show.html.php', [
            'user' => $user,
            'router' => $router,
        ]);
    }

    public function deleteAction(int $userId, Router $router): ?string
    {
        $user = User::find($userId);
        if (! $user) {
            throw new NotFoundException("Missing user with id $userId");
        }

        $user->delete();
        $path = $router->generatePath('user-index');
        $router->redirect($path);
        return null;
    }
}
