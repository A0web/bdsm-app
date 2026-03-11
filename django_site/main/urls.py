from django.urls import path
from .views import home_view

urlpatterns = [
    # 根路径路由到首页视图（英文命名，中文说明）
    path('', home_view, name='home'),
]